/** 与 public/cricket/metadata.json 中每条商品对应的字段（均为可选，除展示标题外有默认值） */
export type ProductMeta = {
  title?: string;
  subtitle?: string;
  /** 数字或字符串均可，如 0 或 "¥100" */
  price?: string | number;
  description?: string;
  highlights?: string[];
  specs?: Record<string, string>;
};

export type CricketImageItem = {
  src: string;
  name: string;
  title: string;
  subtitle?: string;
  price?: string;
  description?: string;
  highlights?: string[];
  specs?: Record<string, string>;
};

export type CricketCategory = {
  category: string;
  images: CricketImageItem[];
};
