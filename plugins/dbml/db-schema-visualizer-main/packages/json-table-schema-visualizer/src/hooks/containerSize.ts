import { useLayoutEffect, useState, RefObject } from "react";

import { type Dimension } from "@/types/dimension";

export function useContainerSize(containerRef: RefObject<HTMLElement>): Dimension {
  const [size, setSize] = useState<Dimension>({
    width: containerRef.current?.offsetWidth || 0,
    height: containerRef.current?.offsetHeight || 0,
  });

  useLayoutEffect(() => {
    const handleResize = (): void => {
      setSize({
        width: containerRef.current?.offsetWidth || 0,
        height: containerRef.current?.offsetHeight || 0,
      });
    };

    handleResize();
    window.addEventListener("resize", handleResize);

    return () => {
      window.removeEventListener("resize", handleResize);
    };
  }, [containerRef.current]);
  return size;
}
