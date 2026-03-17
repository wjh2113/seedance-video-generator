import { NextRequest, NextResponse } from 'next/server';
import { VideoGenerationClient, Config, HeaderUtils, Content } from 'coze-coding-dev-sdk';

export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const { 
      prompt, 
      duration = 5, 
      resolution = '720p', 
      ratio = '16:9',
      imageUrl 
    } = body;

    if (!prompt || typeof prompt !== 'string') {
      return NextResponse.json(
        { error: '请提供有效的视频脚本' },
        { status: 400 }
      );
    }

    // 提取请求头
    const customHeaders = HeaderUtils.extractForwardHeaders(request.headers);

    // 初始化视频生成客户端
    const config = new Config();
    const client = new VideoGenerationClient(config, customHeaders);

    // 构建内容数组
    const content: Content[] = [];

    // 如果有上传的图片，作为第一帧
    if (imageUrl && typeof imageUrl === 'string') {
      content.push({
        type: 'image_url' as const,
        image_url: {
          url: imageUrl,
        },
        role: 'first_frame' as const,
      });
    }

    // 添加文本描述
    content.push({
      type: 'text' as const,
      text: prompt,
    });

    // 调用 Seedance 2.0 生成视频
    const response = await client.videoGeneration(content, {
      model: 'doubao-seedance-1-5-pro-251215',
      duration: duration,
      resolution: resolution as '480p' | '720p' | '1080p',
      ratio: ratio as '16:9' | '9:16' | '1:1' | '4:3' | '3:4' | '21:9' | 'adaptive',
      generateAudio: true,
      watermark: false,
    });

    if (!response.videoUrl) {
      return NextResponse.json(
        { error: '视频生成失败，请重试' },
        { status: 500 }
      );
    }

    return NextResponse.json({
      success: true,
      videoUrl: response.videoUrl,
      taskId: response.response.id,
      duration: response.response.duration,
      resolution: response.response.resolution,
    });
  } catch (error) {
    console.error('Video generation error:', error);
    
    const errorMessage = error instanceof Error 
      ? error.message 
      : '视频生成过程中发生错误';

    return NextResponse.json(
      { error: errorMessage },
      { status: 500 }
    );
  }
}
