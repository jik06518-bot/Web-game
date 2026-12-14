import { Vector3 } from "three";
import { t } from "../save/profile";

export const instructor = new Vector3(8, 0, 3);
export const rooftop = new Vector3(16, 11.7, 2);
export const plaza = new Vector3(0, 0, 3);

/** Progress belongs to one run in Clock City. Campaign saves are separate. */
export class RooftopTrial {
  stage: "invite" | "climb" | "return" | "combo" | "complete" = "invite";

  update(position: Vector3, grounded: boolean, interact: boolean) {
    if (this.stage === "invite" && interact && this.close(position)) {
      this.stage = "climb";
      return "climb";
    }
    if (this.stage === "climb" && grounded && this.close(position)) {
      this.stage = "return";
      return "return";
    }
    if (this.stage === "return" && grounded && this.close(position)) {
      this.stage = "combo";
      return "spawn";
    }
  }

  get target() {
    return {
      invite: instructor,
      climb: rooftop,
      return: plaza,
      combo: null,
      complete: null,
    }[this.stage];
  }

  close(position: Vector3) {
    return this.target !== null && position.distanceTo(this.target) < 3;
  }

  prompt(combo: number) {
    switch (this.stage) {
      case "invite":
        return t("Talk to the rooftop instructor", "با مربی پشت‌بام صحبت کن");
      case "climb":
        return t("Reach the marked roof", "به بام نشانه‌گذاری‌شده برس");
      case "return":
        return t("Return to the plaza", "به میدان برگرد");
      case "combo":
        return [
          t("Heavy • Launch", "ضربهٔ سنگین • پرتاب"),
          t("Attack • Chase", "حمله • تعقیب"),
          t("Heavy • Slam", "ضربهٔ سنگین • کوبش"),
          t("Trial complete", "تمرین کامل شد"),
        ][combo];
      case "complete":
        return t(
          "Rooftop trial complete • Free roam",
          "تمرین پشت‌بام کامل شد • گشت آزاد",
        );
    }
  }
}
