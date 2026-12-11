import type { ComponentProps } from "react";

import { PointerActivationConstraints } from "@dnd-kit/dom";
import {
  type DragDropProvider,
  KeyboardSensor,
  PointerSensor,
} from "@dnd-kit/react";

type Sensors = NonNullable<ComponentProps<typeof DragDropProvider>["sensors"]>;

export const dragSensors: Sensors = [
  PointerSensor.configure({
    activationConstraints: [
      new PointerActivationConstraints.Distance({ value: 6 }),
    ],
    preventActivation: (event) => {
      const target = event.target as Element | null;
      if (target?.closest("[data-drag-handle]")) return false;
      return target?.closest("button, input, textarea, select, a") !== null;
    },
  }),
  KeyboardSensor,
];
