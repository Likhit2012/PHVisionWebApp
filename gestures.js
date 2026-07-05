export class PanZoomController {
  constructor(element) {
    this.element = element;
    this.scale = 1;
    this.panX = 0;
    this.panY = 0;
    this.enabled = false;
    this.activeTouches = new Map();
    this.lastPointer = null;
    this.lastPinchDistance = 0;

    this.onPointerDown = this.onPointerDown.bind(this);
    this.onPointerMove = this.onPointerMove.bind(this);
    this.onPointerUp = this.onPointerUp.bind(this);
    this.onWheel = this.onWheel.bind(this);
  }

  enable() {
    if (this.enabled) {
      return;
    }

    this.enabled = true;
    this.element.addEventListener("pointerdown", this.onPointerDown);
    this.element.addEventListener("pointermove", this.onPointerMove);
    this.element.addEventListener("pointerup", this.onPointerUp);
    this.element.addEventListener("pointercancel", this.onPointerUp);
    this.element.addEventListener("wheel", this.onWheel, { passive: false });
    this.applyTransform();
  }

  disable() {
    this.enabled = false;
    this.activeTouches.clear();
    this.element.removeEventListener("pointerdown", this.onPointerDown);
    this.element.removeEventListener("pointermove", this.onPointerMove);
    this.element.removeEventListener("pointerup", this.onPointerUp);
    this.element.removeEventListener("pointercancel", this.onPointerUp);
    this.element.removeEventListener("wheel", this.onWheel);
  }

  reset() {
    this.scale = 1;
    this.panX = 0;
    this.panY = 0;
    this.lastPointer = null;
    this.lastPinchDistance = 0;
    this.applyTransform();
  }

  onPointerDown(event) {
    if (!this.enabled) {
      return;
    }

    this.element.setPointerCapture(event.pointerId);
    this.activeTouches.set(event.pointerId, { x: event.clientX, y: event.clientY });
    this.lastPointer = { x: event.clientX, y: event.clientY };
    this.lastPinchDistance = this.getPinchDistance();
  }

  onPointerMove(event) {
    if (!this.enabled || !this.activeTouches.has(event.pointerId)) {
      return;
    }

    event.preventDefault();
    this.activeTouches.set(event.pointerId, { x: event.clientX, y: event.clientY });

    if (this.activeTouches.size === 1 && this.lastPointer) {
      this.panX += event.clientX - this.lastPointer.x;
      this.panY += event.clientY - this.lastPointer.y;
      this.lastPointer = { x: event.clientX, y: event.clientY };
    }

    if (this.activeTouches.size >= 2) {
      // Pinch gestures scale the captured frame while the crosshair remains fixed above it.
      const pinchDistance = this.getPinchDistance();

      if (pinchDistance && this.lastPinchDistance) {
        this.scale = clamp(this.scale * (pinchDistance / this.lastPinchDistance), 0.5, 6);
      }

      this.lastPinchDistance = pinchDistance;
    }

    this.applyTransform();
  }

  onPointerUp(event) {
    this.activeTouches.delete(event.pointerId);
    this.lastPointer = null;
    this.lastPinchDistance = this.getPinchDistance();
  }

  onWheel(event) {
    if (!this.enabled) {
      return;
    }

    event.preventDefault();
    const nextScale = this.scale * (event.deltaY < 0 ? 1.08 : 0.92);
    this.scale = clamp(nextScale, 0.5, 6);
    this.applyTransform();
  }

  getPinchDistance() {
    const points = Array.from(this.activeTouches.values());

    if (points.length < 2) {
      return 0;
    }

    return Math.hypot(points[0].x - points[1].x, points[0].y - points[1].y);
  }

  applyTransform() {
    this.element.style.transform = `translate(-50%, -50%) translate(${this.panX}px, ${this.panY}px) scale(${this.scale})`;
  }
}

function clamp(value, min, max) {
  return Math.min(Math.max(value, min), max);
}
