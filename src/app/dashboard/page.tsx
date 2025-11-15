'use client';

import {Suspense, useEffect, useMemo, useRef, useState} from 'react';
import {useSearchParams} from 'next/navigation';
import {Card, CardContent, CardDescription, CardHeader, CardTitle} from '@/components/ui/card';
import {Button} from '@/components/ui/button';
import {Input} from '@/components/ui/input';
import {Select, SelectContent, SelectItem, SelectTrigger, SelectValue} from '@/components/ui/select';
import {ScrollArea} from '@/components/ui/scroll-area';
import {Alert, AlertDescription, AlertTitle} from '@/components/ui/alert';
import {Table, TableBody, TableCell, TableHead, TableHeader, TableRow} from '@/components/ui/table';
import {Upload, LineChart, AlertCircle, Link as LinkIcon} from 'lucide-react';
import {
	LineChart as RLineChart,
	Line,
	XAxis,
	YAxis,
	CartesianGrid,
	Tooltip,
	Legend,
	ResponsiveContainer,
} from 'recharts';
import DataChatbot from '@/components/data-chatbot';
import DailyUpdates from '@/components/daily-updates';

type ParsedDataRow = Record<string, string | number | null>;

function parseCSV(text: string): ParsedDataRow[] {
	const lines = text.split(/\r?\n/).filter(Boolean);
	if (lines.length === 0) return [];
	const headers = lines[0].split(',').map(h => h.trim());
	return lines.slice(1).map(line => {
		const values = line.split(',');
		const row: ParsedDataRow = {};
		headers.forEach((h, i) => {
			const v = (values[i] ?? '').trim();
			const asNum = v === '' ? null : Number(v);
			row[h] = Number.isFinite(asNum) && v !== '' ? asNum : v || null;
		});
		return row;
	});
}

function DashboardContent() {
	const [rows, setRows] = useState<ParsedDataRow[]>([]);
	const [error, setError] = useState<string | null>(null);
	const [xKey, setXKey] = useState<string>('');
	const [yKey, setYKey] = useState<string>('');
	const [sheetUrl, setSheetUrl] = useState<string>('');
	const fileInputRef = useRef<HTMLInputElement>(null);
    const searchParams = useSearchParams();

	const columns = useMemo(() => {
		if (rows.length === 0) return [] as string[];
		return Object.keys(rows[0]);
	}, [rows]);

	const numericColumns = useMemo(() => {
		return columns.filter(c => rows.some(r => typeof r[c] === 'number'));
	}, [columns, rows]);

	function onFileChange(e: React.ChangeEvent<HTMLInputElement>) {
		const file = e.target.files?.[0];
		if (!file) return;
		if (!/\.csv$/i.test(file.name)) {
			setError('Please upload a CSV file.');
			return;
		}
		const reader = new FileReader();
		reader.onload = () => {
			try {
				const text = String(reader.result || '');
				const parsed = parseCSV(text);
				setRows(parsed);
				setError(null);
				setXKey(parsed.length > 0 ? Object.keys(parsed[0])[0] : '');
				setYKey(parsed.length > 0 ? (Object.keys(parsed[0]).find(k => typeof parsed[0][k] === 'number') || '') : '');
			} catch (err) {
				setError('Failed to parse CSV.');
			}
		};
		reader.onerror = () => setError('Failed to read file.');
		reader.readAsText(file);
	}

	async function loadFromSheet() {
		try {
			setError(null);
			const u = sheetUrl.trim();
			if (!u) {
				setError('Enter a Google Sheets share URL or ID.');
				return;
			}
			const isGoogleSheets = /docs.google.com\/spreadsheets\/d\//.test(u) || /^[a-zA-Z0-9-_]+$/.test(u);
			const endpoint = isGoogleSheets ? `/api/sheets/csv?url=${encodeURIComponent(u)}` : u;
			const resp = await fetch(endpoint);
			if (!resp.ok) {
				setError('Failed to fetch CSV from Google Sheets.');
				return;
			}
			const csv = await resp.text();
			const parsed = parseCSV(csv);
			setRows(parsed);
			setXKey(parsed.length > 0 ? Object.keys(parsed[0])[0] : '');
			setYKey(parsed.length > 0 ? (Object.keys(parsed[0]).find(k => typeof parsed[0][k] === 'number') || '') : '');
		} catch {
			setError('Unexpected error while loading sheet.');
		}
	}

    // Auto-load when src query param is provided (e.g., /dashboard?src=/data/main-agro.csv)
    useEffect(() => {
        const src = searchParams.get('src');
        if (src) {
            setSheetUrl(src);
            // fire and forget
            loadFromSheet();
        }
    // eslint-disable-next-line react-hooks/exhaustive-deps
    }, [searchParams]);

	return (
		<section className="container mx-auto px-4 md:px-6 py-10">
			<div className="mb-8 text-center">
				<h1 className="text-3xl md:text-4xl font-bold tracking-tight font-headline">Farm Dashboard</h1>
				<p className="text-muted-foreground mt-2">Manage daily updates, upload data, and explore analytics.</p>
			</div>

			{/* Daily Updates Section */}
			<div className="mb-10">
				<DailyUpdates />
			</div>

			<div className="mb-8 text-center">
				<h2 className="text-2xl md:text-3xl font-bold tracking-tight font-headline">Dataset Dashboard</h2>
				<p className="text-muted-foreground mt-2">Upload a CSV from Google Sheets and explore it interactively.</p>
			</div>

			<div className="grid gap-6 lg:grid-cols-3">
				<Card className="lg:col-span-3">
					<CardHeader>
						<CardTitle>Upload Dataset</CardTitle>
						<CardDescription>Only CSV is supported right now.</CardDescription>
					</CardHeader>
					<CardContent className="flex items-center gap-4">
						<Input ref={fileInputRef} type="file" accept=".csv" onChange={onFileChange} />
						<Button variant="secondary" onClick={() => fileInputRef.current?.click()}>
							<Upload className="mr-2 h-4 w-4" /> Choose File
						</Button>
					</CardContent>
				</Card>

				<Card className="lg:col-span-3">
					<CardHeader>
						<CardTitle>Load from Google Sheets</CardTitle>
						<CardDescription>Paste the share URL or the spreadsheet ID.</CardDescription>
					</CardHeader>
					<CardContent className="flex items-center gap-4">
						<Input value={sheetUrl} onChange={e => setSheetUrl(e.target.value)} placeholder="https://docs.google.com/spreadsheets/d/<ID>/edit?usp=sharing" />
						<Button onClick={loadFromSheet}>
							<LinkIcon className="mr-2 h-4 w-4" /> Load
						</Button>
					</CardContent>
				</Card>

				{error && (
					<Alert variant="destructive" className="lg:col-span-3">
						<AlertCircle className="h-4 w-4" />
						<AlertTitle>Error</AlertTitle>
						<AlertDescription>{error}</AlertDescription>
					</Alert>
				)}

				{rows.length > 0 && (
					<>
						<Card className="lg:col-span-1">
							<CardHeader>
								<CardTitle>Chart Settings</CardTitle>
								<CardDescription>Select axes for the line chart.</CardDescription>
							</CardHeader>
							<CardContent className="space-y-4">
								<div>
									<label className="text-sm font-medium">X Axis</label>
									<Select value={xKey} onValueChange={setXKey}>
										<SelectTrigger className="w-full"><SelectValue placeholder="Select column" /></SelectTrigger>
										<SelectContent>
											{columns.map(c => (
												<SelectItem key={c} value={c}>{c}</SelectItem>
											))}
										</SelectContent>
									</Select>
								</div>
								<div>
									<label className="text-sm font-medium">Y Axis</label>
									<Select value={yKey} onValueChange={setYKey}>
										<SelectTrigger className="w-full"><SelectValue placeholder="Select numeric column" /></SelectTrigger>
										<SelectContent>
											{numericColumns.map(c => (
												<SelectItem key={c} value={c}>{c}</SelectItem>
											))}
										</SelectContent>
									</Select>
								</div>
							</CardContent>
						</Card>

						<Card className="lg:col-span-2">
							<CardHeader>
								<CardTitle>
									<LineChart className="inline-block mr-2 h-5 w-5" /> Line Chart
								</CardTitle>
							</CardHeader>
							<CardContent style={{height: 420}}>
								{!xKey || !yKey ? (
									<p className="text-muted-foreground">Select X and Y axes to visualize.</p>
								) : (
									<ResponsiveContainer width="100%" height="100%">
										<RLineChart data={rows} margin={{top: 20, right: 20, left: 0, bottom: 20}}>
											<CartesianGrid strokeDasharray="3 3" />
											<XAxis dataKey={xKey} tick={{fontSize: 12}} />
											<YAxis tick={{fontSize: 12}} />
											<Tooltip />
											<Legend />
											<Line type="monotone" dataKey={yKey} stroke="#3b82f6" activeDot={{r: 6}} />
										</RLineChart>
									</ResponsiveContainer>
								)}
							</CardContent>
						</Card>

						<Card className="lg:col-span-3">
							<CardHeader>
								<CardTitle>Data Preview</CardTitle>
								<CardDescription>First 100 rows.</CardDescription>
							</CardHeader>
							<CardContent>
								<ScrollArea className="w-full" style={{height: 360}}>
									<Table>
										<TableHeader>
											<TableRow>
												{columns.map(c => (
													<TableHead key={c}>{c}</TableHead>
												))}
											</TableRow>
										</TableHeader>
										<TableBody>
											{rows.slice(0, 100).map((r, idx) => (
												<TableRow key={idx}>
													{columns.map(c => (
														<TableCell key={c}>{String(r[c] ?? '')}</TableCell>
													))}
												</TableRow>
											))}
										</TableBody>
									</Table>
								</ScrollArea>
							</CardContent>
						</Card>

						<Card className="lg:col-span-3">
							<CardHeader>
								<CardTitle>Data Analysis Chat</CardTitle>
								<CardDescription>Ask questions about your uploaded data.</CardDescription>
							</CardHeader>
							<CardContent className="flex justify-center">
								<DataChatbot 
									data={rows} 
									columns={columns} 
									numericColumns={numericColumns} 
								/>
							</CardContent>
						</Card>
					</>
				)}
			</div>
		</section>
	);
}

export default function DashboardPage() {
	return (
		<Suspense fallback={<section className="container mx-auto px-4 md:px-6 py-10"><p>Loading dashboard…</p></section>}>
			<DashboardContent />
		</Suspense>
	);
}
