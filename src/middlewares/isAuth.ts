import { Request, Response, NextFunction } from "express";


export const isAuth = (req:Request, res:Response, next:NextFunction) =>{
    if(!req.session.userId){
        return res.status(401).json({message:"Not authenticated"})
    }
    next();

}

export const isAdmin = (req:Request, res:Response, next:NextFunction) =>{
    if(req.session.role !== "ADMIN"){
        return res.status(403).json({message:"Admin Only"})

    }
    next();
}