import { NextResponse } from 'next/server';
import { getServerSession } from 'next-auth/next';
import { authOptions } from '../../auth/[...nextauth]/route';
import { prisma } from '@/lib/prisma';
import { spawn } from 'child_process';
import path from 'path';

export async function POST(req) {
  try {
    const session = await getServerSession(authOptions);
    if (!session || !session.user || !session.user.isAdmin) {
      return NextResponse.json({ error: 'Unauthorized. Admin access required.' }, { status: 403 });
    }

    const body = await req.json().catch(() => ({}));
    const targetUrl = body.url || 'https://www.goatsenior.com/facility/antara-senior-care/';
    const localPath = body.localPath || '';

    // Initialize run record in the database
    const run = await prisma.scraperRun.create({
      data: {
        triggeredByPartnerId: session.user.id,
        status: 'RUNNING',
        recordsScraped: 0,
        recordsUpdated: 0,
        logOutput: `Starting crawler. Target: ${localPath ? 'Local file ' + localPath : targetUrl}\n`
      }
    });

    // Determine scripts execution arguments
    const scriptPath = path.join(process.cwd(), 'scripts', 'scraper.js');
    const args = localPath ? [scriptPath, '--local', localPath] : [scriptPath, targetUrl];

    // Spawn scraper process asynchronously
    const child = spawn('node', args);
    let logBuffer = `Starting crawler. Target: ${localPath ? 'Local file ' + localPath : targetUrl}\n`;

    child.stdout.on('data', (data) => {
      logBuffer += data.toString();
    });

    child.stderr.on('data', (data) => {
      logBuffer += `ERROR: ${data.toString()}`;
    });

    child.on('close', async (code) => {
      const finalStatus = code === 0 ? 'COMPLETED' : 'FAILED';
      logBuffer += `\nProcess finished with exit code ${code}\n`;
      
      // Update database run entry with logs and completed state
      await prisma.scraperRun.update({
        where: { id: run.id },
        data: {
          status: finalStatus,
          logOutput: logBuffer,
          finishedAt: new Date(),
          recordsScraped: code === 0 ? 1 : 0
        }
      }).catch(err => console.error('Failed to save scraper logs to database:', err));
    });

    return NextResponse.json({ success: true, runId: run.id, status: 'RUNNING' });
  } catch (err) {
    console.error('Trigger scraper API error:', err);
    return NextResponse.json({ error: 'Internal Server Error' }, { status: 500 });
  }
}
