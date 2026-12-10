import React from 'react';
import {
  Apple,
  BatteryLow,
  BedDouble,
  Bike,
  BookOpen,
  Bookmark,
  Briefcase,
  Calendar,
  Citrus,
  Clock,
  CloudRain,
  Coffee,
  Compass,
  Croissant,
  Droplets,
  Heart,
  History,
  Home,
  KeyRound,
  Landmark,
  Luggage,
  MapPin,
  Moon,
  Receipt,
  Repeat,
  ShoppingBag,
  Smartphone,
  Smile,
  Sparkles,
  Sun,
  Tag,
  Ticket,
  TrainFront,
  Users,
  Utensils,
  Waves,
  Wheat,
  Wine,
  Zap,
} from 'lucide-react';

interface VocabSymbolProps {
  symbol: string;
  className?: string;
}

export const VocabSymbol: React.FC<VocabSymbolProps> = ({ symbol, className = 'h-5 w-5' }) => {
  switch (symbol) {
    case 'coffee':
      return <Coffee className={className} />;
    case 'croissant':
      return <Croissant className={className} />;
    case 'droplets':
      return <Droplets className={className} />;
    case 'receipt':
      return <Receipt className={className} />;
    case 'utensils':
      return <Utensils className={className} />;
    case 'moon':
      return <Moon className={className} />;
    case 'sparkles':
      return <Sparkles className={className} />;
    case 'wine':
      return <Wine className={className} />;
    case 'landmark':
      return <Landmark className={className} />;
    case 'train':
      return <TrainFront className={className} />;
    case 'ticket':
      return <Ticket className={className} />;
    case 'map':
      return <MapPin className={className} />;
    case 'bike':
      return <Bike className={className} />;
    case 'compass':
      return <Compass className={className} />;
    case 'luggage':
      return <Luggage className={className} />;
    case 'key':
      return <KeyRound className={className} />;
    case 'home':
      return <Home className={className} />;
    case 'book':
      return <BookOpen className={className} />;
    case 'bed':
      return <BedDouble className={className} />;
    case 'briefcase':
      return <Briefcase className={className} />;
    case 'smartphone':
      return <Smartphone className={className} />;
    case 'users':
      return <Users className={className} />;
    case 'heart':
      return <Heart className={className} />;
    case 'wheat':
      return <Wheat className={className} />;
    case 'apple':
      return <Apple className={className} />;
    case 'citrus':
      return <Citrus className={className} />;
    case 'tag':
      return <Tag className={className} />;
    case 'shopping-bag':
      return <ShoppingBag className={className} />;
    case 'waves':
      return <Waves className={className} />;
    case 'sun':
      return <Sun className={className} />;
    case 'cloud-rain':
      return <CloudRain className={className} />;
    case 'history':
      return <History className={className} />;
    case 'calendar':
      return <Calendar className={className} />;
    case 'repeat':
      return <Repeat className={className} />;
    case 'clock':
      return <Clock className={className} />;
    case 'smile':
      return <Smile className={className} />;
    case 'battery-low':
      return <BatteryLow className={className} />;
    case 'bookmark':
      return <Bookmark className={className} />;
    case 'zap':
      return <Zap className={className} />;
    default:
      return <BookOpen className={className} />;
  }
};
