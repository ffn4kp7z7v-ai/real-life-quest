// Neon-Bar im Pixel-Stil: Aussicht und Dach als Pixelbilder (siehe pixel.ts)
import type { Phase } from './daytime';
import { pixelCar, pixelRoof, pixelTrain, pixelView, TRACK_Y } from './pixel';

export function PixelView({ phase }: { phase: Phase }) {
  return (
    <div className="beach pixel-view" aria-hidden="true">
      <img className="px-sky" src={pixelView(phase)} alt="" />
      <img className="px-train" src={pixelTrain()} alt="" style={{ top: `${(TRACK_Y - 0.048) * 100}%` }} />
      <img className="px-car" src={pixelCar()} alt="" />
      <img className="px-car px-car2" src={pixelCar()} alt="" />
    </div>
  );
}

export function PixelRoof() {
  return <img className="roof roof-tall px-roof" src={pixelRoof()} alt="" aria-hidden="true" />;
}
