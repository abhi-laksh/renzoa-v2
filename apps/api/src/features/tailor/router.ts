import { router } from "../../trpc/trpc";
import { tailorCoverLetterProcedure } from "../cover-letter/router";

export const tailorRouter = router({
  coverLetter: tailorCoverLetterProcedure,
});
