import { startRearCamera, stopCamera } from "./camera.js";
import { drawVideoFrameToCanvas, fitCanvasToViewport, sampleSquareAtScreenPoint } from "./canvas.js";
import { PanZoomController } from "./gestures.js";
import { findClosestPh, getPhInfo } from "./ph.js";

const welcomeScreen = document.querySelector("#welcomeScreen");
const cameraScreen = document.querySelector("#cameraScreen");
const startButton = document.querySelector("#startButton");
const captureButton = document.querySelector("#captureButton");
const analyzeButton = document.querySelector("#analyzeButton");
const resetButton = document.querySelector("#resetButton");
const analysisControls = document.querySelector("#analysisControls");
const video = document.querySelector("#cameraPreview");
const canvas = document.querySelector("#captureCanvas");
const statusMessage = document.querySelector("#statusMessage");
const resultModal = document.querySelector("#resultModal");
const closeModalButton = document.querySelector("#closeModalButton");
const backHomeButton = document.querySelector("#backHomeButton");
const welcomeHint = document.querySelector("#welcomeHint");
const phValue = document.querySelector("#phValue");
const rgbValue = document.querySelector("#rgbValue");
const colourPreview = document.querySelector("#colourPreview");
const phCategory = document.querySelector("#phCategory");
const phMeaning = document.querySelector("#phMeaning");
const phExamples = document.querySelector("#phExamples");

const panZoom = new PanZoomController(canvas);
let statusTimer = 0;

startButton.addEventListener("click", startCameraFlow);
captureButton.addEventListener("click", captureFrame);
analyzeButton.addEventListener("click", analyzeCrosshairSample);
resetButton.addEventListener("click", resetToLiveCamera);
closeModalButton.addEventListener("click", closeResultModal);
backHomeButton.addEventListener("click", backToHome);
resultModal.addEventListener("click", (event) => {
  if (event.target === resultModal) {
    closeResultModal();
  }
});
window.addEventListener("resize", handleResize);

async function startCameraFlow() {
  welcomeHint.textContent = "Requesting camera permission...";
  showStatus("Requesting camera permission...");
  startButton.disabled = true;

  try {
    await startRearCamera(video);
    welcomeScreen.classList.add("is-hidden");
    cameraScreen.classList.remove("is-hidden");
    showLiveMode();
    showStatus("Camera ready");
  } catch (error) {
    startButton.disabled = false;
    welcomeHint.textContent = error.message || "Camera permission was denied.";
  }
}

function captureFrame() {
  try {
    drawVideoFrameToCanvas(video, canvas);
    video.classList.add("is-hidden");
    canvas.classList.remove("is-hidden");
    captureButton.classList.add("is-hidden");
    analysisControls.classList.remove("is-hidden");
    panZoom.reset();
    panZoom.enable();
    showStatus("Frame captured. Move or zoom the image under the crosshair.");
  } catch (error) {
    showStatus(error.message);
  }
}

function analyzeCrosshairSample() {
  try {
    // The crosshair is fixed in screen space, so we sample the canvas pixel currently beneath screen center.
    const averageRgb = sampleSquareAtScreenPoint(canvas, window.innerWidth / 2, window.innerHeight / 2, 20);
    const match = findClosestPh(averageRgb);
    showResult(match.ph, averageRgb);
  } catch (error) {
    showStatus(error.message || "Unable to analyze this frame.");
  }
}

async function resetToLiveCamera() {
  closeResultModal();
  showLiveMode();

  if (!video.srcObject) {
    try {
      await startRearCamera(video);
    } catch (error) {
      showStatus(error.message || "Unable to restart camera.");
    }
  }
}

function backToHome() {
  closeResultModal();
  stopCamera(video);
  panZoom.disable();
  panZoom.reset();
  canvas.classList.add("is-hidden");
  video.classList.add("is-hidden");
  captureButton.classList.remove("is-hidden");
  analysisControls.classList.add("is-hidden");
  cameraScreen.classList.add("is-hidden");
  welcomeScreen.classList.remove("is-hidden");
  startButton.disabled = false;
  welcomeHint.textContent = "Camera access requires HTTPS or localhost.";
}

function showLiveMode() {
  panZoom.disable();
  panZoom.reset();
  video.classList.remove("is-hidden");
  canvas.classList.add("is-hidden");
  captureButton.classList.remove("is-hidden");
  analysisControls.classList.add("is-hidden");
}

function showResult(ph, averageRgb) {
  const phInfo = getPhInfo(ph);

  phValue.textContent = ph.toString();
  rgbValue.textContent = `${averageRgb.r}, ${averageRgb.g}, ${averageRgb.b}`;
  colourPreview.style.backgroundColor = `rgb(${averageRgb.r}, ${averageRgb.g}, ${averageRgb.b})`;
  phCategory.textContent = phInfo.category;
  phMeaning.textContent = phInfo.meaning;
  phExamples.textContent = phInfo.examples.length ? phInfo.examples.join(", ") : "No examples configured.";
  resultModal.classList.remove("is-hidden");
}

function closeResultModal() {
  resultModal.classList.add("is-hidden");
}

function handleResize() {
  if (!canvas.classList.contains("is-hidden")) {
    fitCanvasToViewport(canvas);
    panZoom.applyTransform();
  }
}

function showStatus(message) {
  clearTimeout(statusTimer);
  statusMessage.textContent = message;
  statusMessage.classList.add("is-visible");
  statusTimer = window.setTimeout(() => {
    statusMessage.classList.remove("is-visible");
  }, 2600);
}

window.addEventListener("pagehide", () => stopCamera(video));
