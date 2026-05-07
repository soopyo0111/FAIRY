export interface FilmProduct {
  id: string;
  name: string;
  price: number;
  description: string;
  image: string;
  category: string;
}

export const PRODUCTS: FilmProduct[] = [
  {
    id: "basic",
    name: "BASIC Line",
    price: 300000,
    description: "가장 합리적인 가격으로 시작하는 고품질 보호 솔루션",
    image: "https://images.unsplash.com/photo-1621360841013-c7683c659ec6?auto=format&fit=crop&q=80&w=800",
    category: "생활보호ppf용",
  },
  {
    id: "signature",
    name: "SIGNATURE Line",
    price: 800000,
    description: "독보적인 광택과 방오력, 자가 복원 기술이 집약된 주력 라인업",
    image: "https://images.unsplash.com/photo-1614162692292-7ac56d7f7f1e?auto=format&fit=crop&q=80&w=800",
    category: "전체ppf용 프리미엄 라인",
  },
  {
    id: "matte",
    name: "MATTE Series",
    price: 990000,
    description: "고급스러운 무광 질감으로 차량의 선을 극대화하는 매트 필름",
    image: "https://images.unsplash.com/photo-1632245889029-e406fbdd2d05?auto=format&fit=crop&q=80&w=800",
    category: "무광 ppf",
  },
  {
    id: "black-glossy",
    name: "BLACK Glossy",
    price: 990000,
    description: "심도 깊은 블랙 광택으로 압도적인 존재감을 선사하는 컬러 PPF",
    image: "https://images.unsplash.com/photo-1611821064430-0d40291d0f0b?auto=format&fit=crop&q=80&w=800",
    category: "검정유광 ppf",
  },
  {
    id: "color",
    name: "COLOR Series",
    price: 1300000,
    description: "도색 그 이상의 완성도, 차량의 가치를 높이는 프리미엄 컬러 체인지",
    image: "https://images.unsplash.com/photo-1552519507-da3b142c6e3d?auto=format&fit=crop&q=80&w=800",
    category: "컬러 ppf",
  },
];
