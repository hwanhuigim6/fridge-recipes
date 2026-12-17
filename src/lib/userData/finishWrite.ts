import { refresh } from "next/cache";
import { SAVE_FAILURE, SIGNED_OUT_FAILURE, type ActionResult } from "./messages";
import type { WriteResult } from "./userDb";

/** 저장했으면 화면을 새로 그리고, 못 했으면 이유를 알려 준다. 서버 액션에서만 부를 수 있다. */
export function finishWrite(result: WriteResult, notFoundMessage: string): ActionResult {
  switch (result) {
    case "done":
      refresh();
      return { status: "done" };
    case "notFound":
      return { status: "failed", message: notFoundMessage };
    case "signedOut":
      return SIGNED_OUT_FAILURE;
    case "failed":
      return SAVE_FAILURE;
  }
}
