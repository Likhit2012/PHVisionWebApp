export async function startRearCamera(videoElement) {
  if (!navigator.mediaDevices?.getUserMedia) {
    throw new Error("Camera access is not supported by this browser.");
  }

  const preferredConstraints = {
    audio: false,
    video: {
      facingMode: { ideal: "environment" },
      width: { ideal: 1920 },
      height: { ideal: 1080 }
    }
  };

  try {
    return await openStream(videoElement, preferredConstraints);
  } catch (error) {
    // Some browsers reject environment constraints. Falling back keeps desktop testing usable.
    return openStream(videoElement, { audio: false, video: true });
  }
}

export function stopCamera(videoElement) {
  const stream = videoElement.srcObject;

  if (stream) {
    stream.getTracks().forEach((track) => track.stop());
    videoElement.srcObject = null;
  }
}

async function openStream(videoElement, constraints) {
  const stream = await navigator.mediaDevices.getUserMedia(constraints);
  videoElement.srcObject = stream;
  await videoElement.play();
  return stream;
}
