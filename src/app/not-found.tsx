import Link from "next/link";

export default function NotFound() {
  return (
    <div className="py-8">
      <h1 className="text-2xl font-bold">찾는 화면이 없어요</h1>
      <p className="mt-2 text-muted">주소가 바뀌었거나 잘못 입력되었을 수 있어요.</p>
      <Link href="/" className="mt-6 inline-block font-medium text-leaf underline underline-offset-4">
        첫 화면으로 가기
      </Link>
    </div>
  );
}
