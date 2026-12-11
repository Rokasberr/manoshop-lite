import {
  BriefcaseBusiness, Calculator, Fence, Flower2, Hammer, HardHat, PawPrint,
  Plane, Scale, Scissors, Smile, Trees, Truck, UtensilsCrossed, Wrench
} from "lucide-react";
import type { ProjectService } from "./webServices";

export const industries = [
  { id: "auto", match: /autoservis|padang|automobiliu remont/, label: "Autoservisams", icon: Wrench, service: "booking", description: "Parodykite paslaugas ir leiskite vairuotojams rezervuoti apsilankymą internetu." },
  { id: "beauty", match: /grozi|kirpykl|manikiur|pedikiur|kosmetolog|blakstien|barber|salon/, label: "Grožio salonams", icon: Scissors, service: "booking", description: "Pateikite paslaugas ir kainas, o klientams leiskite pasirinkti specialistą ir laisvą vizito laiką." },
  { id: "restaurant", match: /restoran|kavin|baras|staliuk|maitinim/, label: "Restoranams", icon: UtensilsCrossed, service: "booking", description: "Pateikite meniu, darbo laiką ir staliukų rezervaciją vienoje vietoje." },
  { id: "services", match: /paslaugu versl/, label: "Paslaugų verslui", icon: BriefcaseBusiness, service: "website", description: "Aiškiai pristatykite, ką siūlote, ir suteikite klientams patogų būdą pateikti užklausą." },
  { id: "trades", match: /meistr|santechn|elektrik/, label: "Meistrams", icon: Hammer, service: "website", description: "Rodykite atliktus darbus, aptarnaujamą teritoriją ir priimkite užklausas dėl naujų darbų." },
  { id: "construction", match: /statyb|renovacij/, label: "Statybininkams", icon: HardHat, service: "website", description: "Pristatykite paslaugas ir įgyvendintus objektus. Klientai galės pateikti užklausą dėl sąmatos." },
  { id: "dentistry", match: /odontolog|stomatolog|dantu/, label: "Odontologams", icon: Smile, service: "booking", description: "Pristatykite specialistus ir paslaugas, o pacientams suteikite galimybę užsiregistruoti vizitui." },
  { id: "vet", match: /veterinar|gyvun.*klinik/, label: "Veterinarams", icon: PawPrint, service: "booking", description: "Aiškiai pateikite klinikos paslaugas, darbo laiką ir registraciją vizitui." },
  { id: "travel", match: /kelion|ekskursij/, label: "Kelionių organizatoriams", icon: Plane, service: "website", description: "Skelbkite kelionių maršrutus, datas ir kainas bei rinkite užklausas dėl vietų." },
  { id: "terraces", match: /teras/, label: "Terasų meistrams", icon: Fence, service: "website", description: "Parodykite terasų pavyzdžius, medžiagas ir pasiūlykite užklausos formą sąmatai gauti." },
  { id: "law", match: /advokat|teisin/, label: "Advokatams", icon: Scale, service: "website", description: "Pristatykite praktikos sritis ir specialistus bei suteikite aiškų būdą susisiekti." },
  { id: "transport", match: /transport|krovin|logistik/, label: "Transporto įmonėms", icon: Truck, service: "website", description: "Aprašykite vežimo paslaugas ir priimkite užklausas su maršruto bei krovinio informacija." },
  { id: "accounting", match: /buhalter|apskait/, label: "Buhalteriams", icon: Calculator, service: "website", description: "Paaiškinkite apskaitos paslaugas ir leiskite įmonėms pateikti užklausą dėl pasiūlymo." },
  { id: "lodging", match: /sodyb|nakvyn|viesbut/, label: "Sodyboms", icon: Trees, service: "booking", description: "Parodykite erdves, nakvynės galimybes ir klientams aktualias laisvas datas." },
  { id: "flowers", match: /geli|puoks/, label: "Gėlių salonams", icon: Flower2, service: "shop", description: "Sukelkite puokščių katalogą ir priimkite užsakymus atsiėmimui arba pristatymui." }
] satisfies { id: string; match: RegExp; label: string; icon: typeof Wrench; service: ProjectService; description: string }[];
