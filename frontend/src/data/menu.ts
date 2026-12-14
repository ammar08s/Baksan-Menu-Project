import type { Category, Product } from "./menu.types";

export const categories: Category[] = [
    {id: 1, name: "Baklava", sortOrder: 1},
    {id: 2, name: "Kadayif", sortOrder: 2}
];

export const products: Product[] = [
    {id: 1, categoryId: 1, name: "Fistikli Baklava", description: "Bol fistikli ince yufkali baklava", imageUrl: "/test.png", price: 800, isAvailable: true},
    {id: 2, categoryId: 1, name: "Cevizli Baklava", description: "Bol cevizli ince yufkali baklava", imageUrl: "/test2.png", price: 600, isAvailable: true},
    {id: 3, categoryId: 2, name: "Fistikli Kadayif", description: "Bol fistikli ince yufkali kadayif",imageUrl: "/test3.png", price: 800, isAvailable: false},
    {id: 4, categoryId: 2, name: "Cevizli Kadayif", description: "Bol cevizli ince yufkali kadayif",imageUrl: "/test4.png", price: 600, isAvailable: true}
];