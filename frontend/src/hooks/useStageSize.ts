import { RefObject, useEffect, useState } from "react";

type StageSize = {
  width: number;
  height: number;
};

export default function useStageSize(
  container: RefObject<HTMLDivElement>,
  ratio = 0.52,
  minHeight = 300,
  maxHeight = 520
): StageSize {
  const [size, setSize] = useState<StageSize>({ width: 800, height: 400 });

  useEffect(() => {
    const update = () => {
      if (!container.current) {
        return;
      }
      const width = container.current.clientWidth;
      const height = Math.max(minHeight, Math.min(maxHeight, width * ratio));
      setSize({ width, height });
    };

    update();
    window.addEventListener("resize", update);
    return () => window.removeEventListener("resize", update);
  }, [container, ratio, minHeight, maxHeight]);

  return size;
}
