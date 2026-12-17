import ContentSpecs from "./ContentSpecs";
import ControlSpecs from "./ControlSpecs";
import { DocSection } from "./Doc";
import FeatureSpecs from "./FeatureSpecs";

/** Every key in the DESIGN.md components block, rendered with the real components. */
export default function ComponentsSection() {
  return (
    <DocSection id="components" title="Components" lead="Each entry matches a key in the DESIGN.md components block.">
      <ControlSpecs />
      <ContentSpecs />
      <FeatureSpecs />
    </DocSection>
  );
}
