import type { Group, EhrIntegration } from "../types";
import type { EhrStore } from "./types";
import { MedChartIntegration } from "./medchart";
import { HealthSyncIntegration } from "./healthsync";
import { CrestviewMedChartIntegration } from "./customer/crestview-medchart";

export function getEhrIntegration(
  group: Group,
  store: EhrStore
): EhrIntegration | null {
  switch (group.name) {
    case "aurora":
      if (store.vendor !== "medchart") return null;
      return new MedChartIntegration(store.records);

    case "crestview":
      if (store.vendor !== "medchart") return null;
      return new CrestviewMedChartIntegration(store.records);

    case "bayshore":
      if (store.vendor !== "healthsync") return null;
      return new HealthSyncIntegration(store.records);

    default:
      return null;
  }
}
