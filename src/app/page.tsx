import { RecipeCard } from "@/components/RecipeCard";
import { recipeFile } from "@/data/recipeFile";

const SHOWN_RECIPES = 12;

export default function Home() {
  const { recipes } = recipeFile;

  return (
    <>
      <h1 className="text-3xl leading-tight font-bold tracking-tight">
        냉장고에 있는 재료로
        <br />
        오늘 먹을 요리를 찾아요
      </h1>
      <p className="mt-3 text-muted">
        재료와 만드는 법, 영양 정보가 담긴 레시피 {recipes.length.toLocaleString("ko-KR")}개를
        모았어요.
      </p>

      <h2 className="mt-10 text-xl font-bold">레시피 둘러보기</h2>
      <ul className="mt-4 grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
        {recipes.slice(0, SHOWN_RECIPES).map((recipe) => (
          <li key={recipe.id}>
            <RecipeCard recipe={recipe} />
          </li>
        ))}
      </ul>
    </>
  );
}
