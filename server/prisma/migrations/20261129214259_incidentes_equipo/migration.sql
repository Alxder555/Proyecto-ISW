-- CreateEnum
CREATE TYPE "TipoIncidente" AS ENUM ('DANADO', 'PERDIDO');

-- CreateEnum
CREATE TYPE "OrigenIncidente" AS ENUM ('DEVOLUCION', 'ACTUALIZACION_MANUAL');

-- CreateTable
CREATE TABLE "IncidenteEquipo" (
    "id" SERIAL NOT NULL,
    "equipoId" INTEGER NOT NULL,
    "tipo" "TipoIncidente" NOT NULL,
    "origen" "OrigenIncidente" NOT NULL,
    "eventoId" INTEGER,
    "asignacionId" INTEGER,
    "observaciones" TEXT,
    "fecha" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "revisado" BOOLEAN NOT NULL DEFAULT false,
    "fechaRevision" TIMESTAMP(3),

    CONSTRAINT "IncidenteEquipo_pkey" PRIMARY KEY ("id")
);

-- CreateIndex
CREATE INDEX "IncidenteEquipo_revisado_idx" ON "IncidenteEquipo"("revisado");

-- AddForeignKey
ALTER TABLE "IncidenteEquipo" ADD CONSTRAINT "IncidenteEquipo_equipoId_fkey" FOREIGN KEY ("equipoId") REFERENCES "Equipo"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "IncidenteEquipo" ADD CONSTRAINT "IncidenteEquipo_eventoId_fkey" FOREIGN KEY ("eventoId") REFERENCES "Evento"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "IncidenteEquipo" ADD CONSTRAINT "IncidenteEquipo_asignacionId_fkey" FOREIGN KEY ("asignacionId") REFERENCES "AsignacionKit"("id") ON DELETE SET NULL ON UPDATE CASCADE;
