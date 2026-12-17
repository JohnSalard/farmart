import { DocSection } from "./Doc";
import { ListsDemo } from "./ListFormDemo";

export default function ListsSection() {
  return (
    <DocSection id="lists" title="Lists & Filtering" lead="Used by the product list (/products).">
      <div className="-mt-10">
        <ListsDemo />
      </div>
    </DocSection>
  );
}
