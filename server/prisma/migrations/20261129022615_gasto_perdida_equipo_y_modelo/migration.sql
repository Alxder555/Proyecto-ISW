/*
  Warnings:

  - The values [REMUNERACION,OTRO] on the enum `TipoGasto` will be removed. If these variants are still used in the database, this will fail.

*/
-- AlterEnum
BEGIN;
CREATE TYPE "TipoGasto_new" AS ENUM ('MOVILIZACION', 'PEAJE', 'PERDIDA_EQUIPO');
ALTER TABLE "Gasto" ALTER COLUMN "tipo" TYPE "TipoGasto_new" USING ("tipo"::text::"TipoGasto_new");
ALTER TYPE "TipoGasto" RENAME TO "TipoGasto_old";
ALTER TYPE "TipoGasto_new" RENAME TO "TipoGasto";
DROP TYPE "public"."TipoGasto_old";
COMMIT;

-- AlterTable
ALTER TABLE "Gasto" ADD COLUMN     "modeloEquipo" TEXT;
