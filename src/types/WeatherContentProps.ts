import type { WeatherData } from "./WeatherData";

export interface WeatherContentProps {
  weatherData: WeatherData | null;
  loading: boolean;
  error: string | null;
  onRetry: () => void;
  selectedDay: string;
  onSelectDay: (day: string) => void;
}
