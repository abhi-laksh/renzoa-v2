import { router } from "../../trpc/trpc";
import { tailorCoverLetterProcedure } from "../cover-letter/router";
import { tailorResumeProcedure } from "../resume/router";

export const tailorRouter = router({
  resume: tailorResumeProcedure,
  coverLetter: tailorCoverLetterProcedure,
});
