import { Wind, Droplets, Building, Recycle, Handshake } from 'lucide-react';

export interface CoreValue {
  id: string;
  name: string;
  icon: any;
  description: string;
}

export const CORE_VALUES: CoreValue[] = [
  { 
    id: 'clean_air', 
    name: 'Clean Air', 
    icon: Wind, 
    description: 'Clean, breathable and healthy air for everyone' 
  },
  { 
    id: 'clean_water', 
    name: 'Clean Water', 
    icon: Droplets, 
    description: 'Clean drinkable and conscious water supply for everyone' 
  },
  { 
    id: 'safe_cities', 
    name: 'Safe Cities', 
    icon: Building, 
    description: 'Resilient, inclusive and safe cities for everyone' 
  },
  { 
    id: 'zero_waste', 
    name: 'Zero Waste', 
    icon: Recycle, 
    description: 'Zero waste (approximations)' 
  },
  { 
    id: 'fair_trade', 
    name: 'Fair Trade', 
    icon: Handshake, 
    description: 'Fair trade practices' 
  }
];

export default CORE_VALUES;