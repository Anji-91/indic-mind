import {book, calendar} from "@/lib/calendar";
import DailyReader from "./reader";

export const metadata={title:"Daily wisdom · 365 readings | Indic Mind"};
export default function Daily(){
  return <DailyReader entries={calendar} translator={book.translator} url={book.url}/>;
}
