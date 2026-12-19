import { createRoot } from "react-dom/client";
import { SupplementExplorer } from "../../src/components/supplements/SupplementExplorer";
import { publicSupplementCycle, publicSupplementSchools } from "../../src/content/supplement-catalog";
createRoot(document.getElementById("supplements")!).render(<SupplementExplorer schools={publicSupplementSchools} cycle={publicSupplementCycle} initialLanguage={navigator.language.toLowerCase().startsWith("zh") ? "zh" : "en"} web />);
