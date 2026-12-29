'use client';

import Image from 'next/image';
import NoEquipmentImage from '../../../../../../../public/assets/scoresheet/no-equipment.svg';

export function EquipmentSymbol() {
  return <Image src={NoEquipmentImage} alt="" width={17} height={17} loading="eager" />;
}
