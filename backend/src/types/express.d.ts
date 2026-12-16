import "express";

declare global {
  namespace Express {
    interface Locals {
      branchId?: string
    }
  }
}