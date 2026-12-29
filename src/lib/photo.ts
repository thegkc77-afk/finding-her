// The photo rides inside the link, so it is squeezed to fit a character budget.
//
// Phone photos are the hard case: a gallery pick can be a 5 MB HEIC or a JPEG
// carrying its rotation in EXIF. So: show the picked file at once (the builder
// does that with an object URL), decode it properly, and fail with a sentence a
// person can act on rather than an empty preview.

export type Prepared = {
    dataUrl: string;
    chars: number;
    width: number;
    height: number;
    type: string;
};

type Decoded = {
    source: CanvasImageSource;
    width: number;
    height: number;
    release: () => void;
};

const DECODE_TIMEOUT_MS = 20000;

function looksHeic(file: Blob): boolean {
    const name = (file as File).name || '';
    return /image\/(hei[cf]|heif)/i.test(file.type) || /\.hei[cf]$/i.test(name);
}

function decodeWithImg(file: Blob): Promise<HTMLImageElement> {
    return new Promise((resolve, reject) => {
        const url = URL.createObjectURL(file);
        const img = new Image();
        let settled = false;
        const finish = (fn: () => void) => {
            if (settled) return;
            settled = true;
            window.clearTimeout(timer);
            URL.revokeObjectURL(url);
            fn();
        };
        const timer = window.setTimeout(() => finish(() => reject(new Error('slow'))), DECODE_TIMEOUT_MS);
        img.onload = () => finish(() => resolve(img));
        img.onerror = () => finish(() => reject(new Error('decode')));
        img.decoding = 'sync';
        img.src = url;
    });
}

async function decodeImage(file: Blob): Promise<Decoded> {
    // <img> first: it applies EXIF rotation the same way the phone's gallery does,
    // and Safari can decode HEIC through it.
    try {
        const img = await decodeWithImg(file);
        if (img.naturalWidth > 0 && img.naturalHeight > 0) {
            return {
                source: img,
                width: img.naturalWidth,
                height: img.naturalHeight,
                release: () => undefined,
            };
        }
    } catch {
        /* fall through to createImageBitmap */
    }
    if (typeof createImageBitmap === 'function') {
        try {
            const bitmap = await createImageBitmap(file, { imageOrientation: 'from-image' } as ImageBitmapOptions);
            if (bitmap.width > 0 && bitmap.height > 0) {
                return {
                    source: bitmap,
                    width: bitmap.width,
                    height: bitmap.height,
                    release: () => bitmap.close(),
                };
            }
        } catch {
            /* both paths failed */
        }
    }
    if (looksHeic(file)) {
        throw new Error(
            'This phone saved the photo as HEIC, which this browser cannot open. In the picker choose a JPG or PNG, or set the camera to "Most Compatible" and try again.',
        );
    }
    throw new Error('That photo could not be opened. Try another one, or a smaller photo.');
}

function draw(decoded: Decoded, size: number): HTMLCanvasElement {
    const canvas = document.createElement('canvas');
    const ratio = decoded.width / decoded.height;
    const w = ratio >= 1 ? size : Math.max(1, Math.round(size * ratio));
    const h = ratio >= 1 ? Math.max(1, Math.round(size / ratio)) : size;
    canvas.width = w;
    canvas.height = h;
    const ctx = canvas.getContext('2d');
    if (!ctx) throw new Error('This browser cannot prepare the photo.');
    ctx.imageSmoothingEnabled = true;
    ctx.imageSmoothingQuality = 'high';
    ctx.fillStyle = '#fdfaf2';
    ctx.fillRect(0, 0, w, h);
    // cover-crop to a square-ish keepsake
    const side = Math.min(decoded.width, decoded.height);
    const sx = (decoded.width - side) / 2;
    const sy = (decoded.height - side) / 2;
    ctx.drawImage(decoded.source, sx, sy, side, side, 0, 0, w, h);
    return canvas;
}

/** Shrink a photo until its data URI fits the budget. Returns the smallest try if nothing fits. */
export async function preparePhoto(file: Blob, maxChars: number): Promise<Prepared> {
    const decoded = await decodeImage(file);
    try {
        const sizes = [320, 280, 240, 200, 168, 140, 116, 96];
        const qualities = [0.72, 0.62, 0.52, 0.44, 0.36, 0.3, 0.24, 0.18];
        let smallest: Prepared | null = null;
        for (const size of sizes) {
            const canvas = draw(decoded, size);
            for (const quality of qualities) {
                let dataUrl = '';
                let type = 'image/webp';
                try {
                    dataUrl = canvas.toDataURL('image/webp', quality);
                } catch {
                    dataUrl = '';
                }
                if (!dataUrl.startsWith('data:image/webp')) {
                    try {
                        dataUrl = canvas.toDataURL('image/jpeg', quality);
                        type = 'image/jpeg';
                    } catch {
                        dataUrl = '';
                    }
                }
                // an empty canvas encode comes back as "data:," — treat it as a miss
                if (!dataUrl || dataUrl.length < 200) continue;
                const prepared: Prepared = {
                    dataUrl,
                    chars: dataUrl.length,
                    width: canvas.width,
                    height: canvas.height,
                    type,
                };
                if (!smallest || prepared.chars < smallest.chars) smallest = prepared;
                if (prepared.chars <= maxChars) return prepared;
            }
        }
        if (!smallest) throw new Error('This browser could not shrink the photo. Try a JPG or PNG.');
        return smallest;
    } finally {
        decoded.release();
    }
}
