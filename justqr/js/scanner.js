import { getTranslation } from "./i18n.js";
let decoderReady;

function loadDecoder() {
  return (decoderReady ||= new Promise((resolve, reject) => {
    if (window.jsQR)
      return resolve(window.jsQR);

    const script = document.createElement("script");
    script.src = "./vendor/jsQR.js";
    script.onload = () => resolve(window.jsQR);
    script.onerror = reject;

    document.head.append(script);
  }));
}

export async function decodeImage(file) {
  const decode = await loadDecoder();
  const bitmap = await bitmapFromFile(file);
  const scale = Math.min(1, 1800 / Math.max(bitmap.width, bitmap.height));
  const canvas = document.createElement("canvas");

  canvas.width = Math.max(1, Math.round(bitmap.width * scale));
  canvas.height = Math.max(1, Math.round(bitmap.height * scale));

  const context = canvas.getContext("2d", { willReadFrequently: true });
  context.drawImage(bitmap.source || bitmap, 0, 0, canvas.width, canvas.height);
  bitmap.close?.();

  const image = context.getImageData(0, 0, canvas.width, canvas.height);
  return (
    decode(image.data, image.width, image.height, {
      inversionAttempts: "attemptBoth",
    })?.data || null
  );
}

function bitmapFromFile(file) {
  if (typeof createImageBitmap === "function")
    return createImageBitmap(file);

  return new Promise((resolve, reject) => {
    const image = new Image();
    const url = URL.createObjectURL(file);

    image.onload = () => {
      URL.revokeObjectURL(url);
      resolve({
        source: image,
        width: image.naturalWidth,
        height: image.naturalHeight,
        close() { },
      });
    };
    image.onerror = () => {
      URL.revokeObjectURL(url);
      reject(new Error("image"));
    };
    image.src = url;
  });
}

export class CameraScanner {
  constructor(video, select) {
    this.video = video;
    this.select = select;
    this.stream = null;
    this.frame = 0;
    this.onResult = null;
    this.devices = [];
    this.lastScan = 0;
  }

  async start(onResult, deviceId) {
    this.stop();
    this.onResult = onResult;

    if (!navigator.mediaDevices?.getUserMedia)
      throw new Error("unsupported");

    const constraints = {
      audio: false,
      video: deviceId
        ? { deviceId: { exact: deviceId } }
        : { facingMode: { ideal: "environment" } },
    };

    this.stream = await navigator.mediaDevices.getUserMedia(constraints);
    this.video.srcObject = this.stream;
    await this.video.play();

    this.devices = (await navigator.mediaDevices.enumerateDevices()).filter(
      (device) => device.kind === "videoinput",
    );

    this.select.replaceChildren(
      ...this.devices.map((device, index) => {
        const option = document.createElement("option");
        option.value = device.deviceId;
        option.textContent =
          device.label ||
          getTranslation("cameraNumber").replace("{number}", String(index + 1));
        if (device.deviceId === deviceId) option.selected = true;
        return option;
      }),
    );

    this.lastScan = 0;
    this.frame = requestAnimationFrame(() => this.scanFrame());
  }

  async scanFrame() {
    if (!this.stream || this.video.readyState < 2) {
      this.frame = requestAnimationFrame(() => this.scanFrame());
      return;
    }

    const now = performance.now();
    if (now - this.lastScan > 180) {
      this.lastScan = now;

      const max = 960;
      const scale = Math.min(
        1,
        max / Math.max(this.video.videoWidth, this.video.videoHeight),
      );

      const width = Math.max(1, Math.round(this.video.videoWidth * scale));
      const height = Math.max(1, Math.round(this.video.videoHeight * scale));
      const canvas = document.createElement("canvas");

      canvas.width = width;
      canvas.height = height;

      const context = canvas.getContext("2d", { willReadFrequently: true });
      context.drawImage(this.video, 0, 0, width, height);

      try {
        const decode = await loadDecoder();
        const pixels = context.getImageData(0, 0, width, height);

        const result = decode(pixels.data, width, height, {
          inversionAttempts: "dontInvert",
        });

        if (result) {
          const callback = this.onResult;
          this.stop();
          callback?.(result.data);
          return;
        }
      } catch { }
    }

    this.frame = requestAnimationFrame(() => this.scanFrame());
  }

  stop() {
    if (this.frame)
      cancelAnimationFrame(this.frame);

    this.frame = 0;
    this.stream?.getTracks().forEach((track) => track.stop());
    this.stream = null;
    this.video.pause();

    this.video.srcObject = null;
  }
}
