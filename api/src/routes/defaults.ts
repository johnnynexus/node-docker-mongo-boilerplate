import express, { type Router, type RequestHandler } from "express";

const defaultRouter = express.Router();

const methodNotAllowed: RequestHandler = (req, res) => {
    res.status(405).json({
        code: 405,
        message: `${req.method} method not allowed for route ${req.originalUrl}`,
    });
};

export const defaultRoutes = (router: Router): void => {
    router.use("/", defaultRouter);

    defaultRouter.get("/healthz", (_req, res) => {
        res.status(200).json({ status: "ok" });
    });

    defaultRouter
        .route("/ping")
        .get((_req, res) => {
            res.status(200).json({ message: "pong" });
        })
        .all(methodNotAllowed);
};
