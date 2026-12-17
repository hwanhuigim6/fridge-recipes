import { MyRecipesTabs } from "@/components/MyRecipesTabs";

export default function MyRecipesLayout({ children }: LayoutProps<"/me">) {
  return (
    <>
      <h1 className="text-2xl font-bold">내 요리</h1>
      <MyRecipesTabs />
      {children}
    </>
  );
}
