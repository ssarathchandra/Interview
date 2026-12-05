import { createClient } from '@deepgram/sdk';
import process from 'node:process';

export async function transcribeAudioBuffer(
  audioBuffer: Buffer,
  mimetype: string
): Promise<string> {
  const apiKey = process.env.DEEPGRAM_API_KEY;
  if (!apiKey) {
    throw new Error('DEEPGRAM_API_KEY is not configured');
  }

  const deepgram = createClient(apiKey);
  const { result, error } = await deepgram.listen.prerecorded.transcribeFile(
    audioBuffer,
    {
      model: 'nova-2',
      smart_format: true,
      mimetype,
    }
  );

  if (error) {
    throw error;
  }

  return (
    result?.results?.channels?.[0]?.alternatives?.[0]?.transcript?.trim() ?? ''
  );
}
