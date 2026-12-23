import { Observable, of } from 'rxjs';

/**
 * Minimal stand-in for Angular's HttpClient: records the requests made by
 * TranslatePoHttpLoader and replays a configurable response observable.
 */
export class FakeHttpClient {

	public calls: Array<{ url: string; options: any }> = [];
	public response: Observable<string> = of('');

	public get(url: string, options?: any): Observable<string> {
		this.calls.push({ url, options });
		return this.response;
	}

}
