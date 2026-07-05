export function drawVideoFrameToCanvas(videoElement, canvas) {
  const width = videoElement.videoWidth;
  const height = videoElement.videoHeight;

  if (!width || !height) {
    throw new Error("The camera frame is not ready yet.");
  }

  canvas.width = width;
  canvas.height = height;

  const context = canvas.getContext("2d", { willReadFrequently: true });
  context.drawImage(videoElement, 0, 0, width, height);
  fitCanvasToViewport(canvas);
}

export function fitCanvasToViewport(canvas) {
  if (!canvas.width || !canvas.height) {
    return;
  }

  const viewportWidth = window.innerWidth;
  const viewportHeight = window.innerHeight;
  const coverScale = Math.max(viewportWidth / canvas.width, viewportHeight / canvas.height);

  canvas.style.width = `${canvas.width * coverScale}px`;
  canvas.style.height = `${canvas.height * coverScale}px`;
}

export function sampleSquareAtScreenPoint(canvas, screenX, screenY, sampleSize = 20) {
  const rect = canvas.getBoundingClientRect();
  // getBoundingClientRect includes the current pan/zoom transform, making screen-to-pixel mapping reliable.
  const canvasX = ((screenX - rect.left) / rect.width) * canvas.width;
  const canvasY = ((screenY - rect.top) / rect.height) * canvas.height;
  const half = sampleSize / 2;

  const x = clamp(Math.round(canvasX - half), 0, Math.max(0, canvas.width - sampleSize));
  const y = clamp(Math.round(canvasY - half), 0, Math.max(0, canvas.height - sampleSize));
  const width = Math.min(sampleSize, canvas.width - x);
  const height = Math.min(sampleSize, canvas.height - y);

  const context = canvas.getContext("2d", { willReadFrequently: true });
  const pixels = context.getImageData(x, y, width, height).data;

  return averageRgb(pixels);
}

function averageRgb(pixels) {
  let red = 0;
  let green = 0;
  let blue = 0;
  const pixelCount = pixels.length / 4;

  for (let index = 0; index < pixels.length; index += 4) {
    red += pixels[index];
    green += pixels[index + 1];
    blue += pixels[index + 2];
  }

  return {
    r: Math.round(red / pixelCount),
    g: Math.round(green / pixelCount),
    b: Math.round(blue / pixelCount)
  };
}

function clamp(value, min, max) {
  return Math.min(Math.max(value, min), max);
}
