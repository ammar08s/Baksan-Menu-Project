import type { Category, Product } from "./menu.types";

export const categories: Category[] = [
    {id: 1, name: "Baklava", sortOrder: 1},
    {id: 2, name: "Kadayıf", sortOrder: 2},
    {id: 3, name: "Sütlü Tatlılar", sortOrder: 3},
];

export const products: Product[] = [
    {id: 1, category: categories[0], name: "Fistikli Baklava", description: "Bol fistikli ince yufkali baklava", imageUrl: "/test.jpg", price: "800.00", isAvailable: true},
    {id: 2, category: categories[0], name: "Cevizli Baklava", description: "Bol cevizli ince yufkali baklava", imageUrl: "/test5.jpg", price: "600.00", isAvailable: true},
    {id: 3, category: categories[1], name: "Fistikli Kadayif", description: "Bol fistikli ince yufkali kadayif", imageUrl: "/test3.jpg", price: "800.00", isAvailable: false},
    {id: 4, category: categories[1], name: "Cevizli Kadayif", description: "Bol cevizli ince yufkali kadayif", imageUrl: "/test4.jpg", price: "600.00", isAvailable: true},
    {id: 5, category: categories[2], name: "Çilekli Magnolya", description: "Çilekli Magnolya", imageUrl: "/test2.jpg", price: "150.00", isAvailable: true},
];