/* Lo que la página deja o encuentra en window. */
declare const ATMOV: { v: 'si' | 'no' | null; equipo(): boolean };
declare const claude: any;
interface Window {
  ATMOV: typeof ATMOV;
  atlasVinc?: string | null;
  claude?: any;
  NUB?: any;
}
