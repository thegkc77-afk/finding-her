// The photo rides inside the link, so it is squeezed to fit a character budget.

export type Prepared = {
    dataUrl: string;
    chars: number;
    width: number;
    height: number;
    type: string;
};

function loadImage(file: Blob): Promise<HTMLImageElement> {
    return new Promise((resolve, reject) => {
        const url = URL.createObjectURL(file);
        const img = new Image();
        img.onload = () => {
            URL.revokeObjectURL(url);
            resolve(img);
        };
        img.onerror = () => {
            URL.revokeObjectURL(url);
            reject(new Error('That file could not be read as an image.'));
        };
        img.src = url;
    });
}

function draw(img: HTMLImageElement, size: number): HTMLCanvasElement {
    const canvas = document.createElement('canvas');
    const ratio = img.width / img.height;
    const w = ratio >= 1 ? size : Math.round(size * ratio);
    const h = ratio >= 1 ? Math.round(size / ratio) : size;
    canvas.width = w;
    canvas.height = h;
    const ctx = canvas.getContext('2d');
    if (!ctx) throw new Error('This browser cannot prepare the photo.');
    ctx.imageSmoothingQuality = 'high';
    ctx.fillStyle = '#fdfaf2';
    ctx.fillRect(0, 0, w, h);
    // cover-crop to a square-ish keepsake
    const side = Math.min(img.width, img.height);
    const sx = (img.width - side) / 2;
    const sy = (img.height - side) / 2;
    ctx.drawImage(img, sx, sy, side, side, 0, 0, w, h);
    return canvas;
}

/** Shrink a photo until its data URI fits the budget. Returns the smallest try if nothing fits. */
export async function preparePhoto(file: Blob, maxChars: number): Promise<Prepared> {
    const img = await loadImage(file);
    const sizes = [320, 280, 240, 200, 168, 140];
    const qualities = [0.7, 0.6, 0.5, 0.42, 0.34, 0.26];
    let smallest: Prepared | null = null;
    for (const size of sizes) {
        const canvas = draw(img, size);
        for (const quality of qualities) {
            let dataUrl = canvas.toDataURL('image/webp', quality);
            let type = 'image/webp';
            if (!dataUrl.startsWith('data:image/webp')) {
                dataUrl = canvas.toDataURL('image/jpeg', quality);
                type = 'image/jpeg';
            }
            const prepared: Prepared = { dataUrl, chars: dataUrl.length, width: canvas.width, height: canvas.height, type };
            if (!smallest || prepared.chars < smallest.chars) smallest = prepared;
            if (prepared.chars <= maxChars) return prepared;
        }
    }
    if (!smallest) throw new Error('This browser cannot prepare the photo.');
    return smallest;
}
