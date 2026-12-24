import fs from "fs";
import path from "path";

export type LocalInfoItem = {
  id: string;
  name: string;
  category: "행사" | "혜택";
  startDate: string;
  endDate: string;
  location: string;
  target: string;
  summary: string;
  description?: string;
  link: string;
};

export type LocalInfoData = {
  lastUpdated: string;
  source: string;
  items: LocalInfoItem[];
};

export function getLocalInfo(): LocalInfoData {
  const filePath = path.join(process.cwd(), "public", "data", "local-info.json");
  const fileContents = fs.readFileSync(filePath, "utf-8");
  return JSON.parse(fileContents) as LocalInfoData;
}

export function getLocalInfoById(id: string): LocalInfoItem | undefined {
  const data = getLocalInfo();
  return data.items.find((item) => item.id === id);
}

export function formatPeriod(startDate: string, endDate: string): string {
  if (startDate === endDate) {
    return startDate.replace(/-/g, ".");
  }
  return `${startDate.replace(/-/g, ".")} ~ ${endDate.replace(/-/g, ".")}`;
}
