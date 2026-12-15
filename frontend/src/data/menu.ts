import type { Category, Product } from "./menu.types";

export const categories: Category[] = [
    {id: 1, name: "Baklava", sortOrder: 1},
    {id: 2, name: "Kadayıf", sortOrder: 2},
    {id: 3, name: "Sütlü Tatlılar", sortOrder: 3},
];

export const products: Product[] = [
    {id: 1, categoryId: 1, name: "Fistikli Baklava", description: "Bol fistikli ince yufkali baklava", imageUrl: "/test.jpg", price: 800, isAvailable: true},
    {id: 2, categoryId: 1, name: "Cevizli Baklava", description: "Bol cevizli ince yufkali baklava", imageUrl: "/test5.jpg", price: 600, isAvailable: true},
    {id: 3, categoryId: 2, name: "Fistikli Kadayif", description: "Bol fistikli ince yufkali kadayif", imageUrl: "/test3.jpg", price: 800, isAvailable: false},
    {id: 4, categoryId: 2, name: "Cevizli Kadayif", description: "Bol cevizli ince yufkali kadayif", imageUrl: "/test4.jpg", price: 600, isAvailable: true},
    {id: 5, categoryId: 3, name: "Çilekli Magnolya", description: "Çilekli Magnolya", imageUrl: "/test2.jpg", price: 150, isAvailable: true},
];