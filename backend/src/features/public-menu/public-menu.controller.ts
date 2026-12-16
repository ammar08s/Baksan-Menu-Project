import { RequestHandler } from "express";
import { getPublicMenu } from "./public-menu.service.js";
import { parseParamsToString } from "../helpers/parseBranchId.js";
export const getPublicMenuHandler: RequestHandler = async (req, res) => {
  const publicId = req.params.publicId;
  const parsedPublicId = parseParamsToString(publicId)
  if (!parsedPublicId)
    return res.status(400).json({ error: "Public ID is required." })

  const publicMenu = await getPublicMenu(parsedPublicId);

  switch (publicMenu.kind){
    case "unavailable":
      return res.status(404).json({ message: "Menu unavailable." })
    case "available":
      return res.status(200).json({ products: publicMenu.products });
  }
}