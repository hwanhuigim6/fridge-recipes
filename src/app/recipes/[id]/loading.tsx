import { BackLink } from "@/components/BackToListLink";

/** 목록에서 누르자마자 보여 주는 자리 표시. 내용이 왔을 때 화면이 밀리지 않도록 상세 화면과 크기를 맞춘다. */
export default function RecipeLoading() {
  return (
    <div className="mx-auto max-w-3xl" role="status">
      <BackLink href="/recipes">레시피 찾기</BackLink>
      <div className="mt-2 aspect-[4/3] w-full animate-pulse rounded-xl bg-line sm:aspect-[16/9]" />
      <p className="mt-5 py-2 text-muted">레시피를 불러오는 중…</p>
    </div>
  );
}
