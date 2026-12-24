import { dataCentre } from "./dataCentre";
import { smartCity } from "./smartCity";
import { waste } from "./waste";
import { devforge } from "./devforge";
import { jobAgent } from "./jobAgent";
import { careerTower } from "./careerTower";
import { skillsYard } from "./skillsYard";
import { btech } from "./btech";
import { campus } from "./campus";
import { signalHill } from "./signalHill";
import { powerLine } from "./powerLine";

// Every district is one function that adds its model to the site.
export const DISTRICTS = [
  dataCentre, smartCity, waste, devforge, jobAgent,
  careerTower, skillsYard, btech, campus, signalHill, powerLine,
];
