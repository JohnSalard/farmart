import { DocSection } from "./Doc";
import { FormsDemo } from "./ListFormDemo";

export default function FormsSection() {
  return (
    <DocSection id="forms" title="Forms" lead="Used by the product form (/products/new). Errors reuse sale red; hints are subtle captions.">
      <div className="-mt-10">
        <FormsDemo />
      </div>
    </DocSection>
  );
}
