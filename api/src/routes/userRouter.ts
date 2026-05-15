import express, { type Router, type Request } from "express";
import { UserService } from "../services/user/UserService.js";
import { NotFoundError } from "../errors/index.js";
import { asyncHandler } from "../middleware/asyncHandler.js";
import { validate } from "../middleware/validate.js";
import { userIdParams, createUserBody, updateUserBody } from "./schemas/userSchemas.js";

const SERVICE = "user";
const userRouter = express.Router();

type IdParams = { _id: string };
type IdReq = Request<IdParams>;

export const userRoutes = (router: Router): void => {
    router.use("/user", userRouter);

    userRouter.get(
        "/:_id",
        validate({ params: userIdParams }, SERVICE),
        asyncHandler(async (req: IdReq, res) => {
            const user = await UserService.get(req.params._id);
            if (!user) throw new NotFoundError(`User ${req.params._id} not found`, SERVICE);
            res.status(200).json(user);
        })
    );

    userRouter.post(
        "/",
        validate({ body: createUserBody }, SERVICE),
        asyncHandler(async (req, res) => {
            const user = await UserService.create(req.body);
            res.status(201).json(user);
        })
    );

    userRouter.put(
        "/:_id",
        validate({ params: userIdParams, body: updateUserBody }, SERVICE),
        asyncHandler(async (req: IdReq, res) => {
            const user = await UserService.update(req.params._id, req.body);
            if (!user) throw new NotFoundError(`User ${req.params._id} not found`, SERVICE);
            res.status(200).json(user);
        })
    );

    userRouter.delete(
        "/:_id",
        validate({ params: userIdParams }, SERVICE),
        asyncHandler(async (req: IdReq, res) => {
            const user = await UserService.delete(req.params._id);
            if (!user) throw new NotFoundError(`User ${req.params._id} not found`, SERVICE);
            res.status(200).json({ message: `User with ${req.params._id} has been deleted` });
        })
    );
};
