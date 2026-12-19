#!/usr/bin/env bash
set -eu
cd "$(dirname "$0")/.."
rm -rf -- apps/web/public/pets-3d apps/web/public/royal-pets
rm -f -- apps/web/public/menu-art/pet.png apps/web/src/PetRescue3D.tsx apps/web/src/pet-art.ts apps/web/src/pets-3d.ts apps/web/src/pets-3d.test.ts
printf '%s\n' 'Fișierele animăluțelor au fost eliminate din proiectul local.'
