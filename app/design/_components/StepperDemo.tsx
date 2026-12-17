"use client";

import { useState } from "react";
import QuantityStepper from "../../components/QuantityStepper";

export default function StepperDemo() {
  const [a, setA] = useState(1);
  const [b, setB] = useState(2);
  return (
    <div className="flex flex-col items-center gap-3">
      <QuantityStepper value={a} onChange={setA} />
      <QuantityStepper value={b} onChange={setB} size="md" />
    </div>
  );
}
