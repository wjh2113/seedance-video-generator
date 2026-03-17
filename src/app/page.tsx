'use client';

import { useState, useRef } from 'react';
import { Button } from '@/components/ui/button';
import { Textarea } from '@/components/ui/textarea';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Label } from '@/components/ui/label';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Slider } from '@/components/ui/slider';
import { Loader2, Play, Video, Sparkles, Upload, X, User, Image as ImageIcon } from 'lucide-react';

export default function Home() {
  const [script, setScript] = useState('');
  const [isGenerating, setIsGenerating] = useState(false);
  const [isUploading, setIsUploading] = useState(false);
  const [videoUrl, setVideoUrl] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [progress, setProgress] = useState('');

  // 图片上传相关
  const [actorImageUrl, setActorImageUrl] = useState<string | null>(null);
  const [actorImagePreview, setActorImagePreview] = useState<string | null>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);

  // 视频参数
  const [duration, setDuration] = useState(5);
  const [resolution, setResolution] = useState<'480p' | '720p' | '1080p'>('720p');
  const [ratio, setRatio] = useState<'16:9' | '9:16' | '1:1'>('16:9');

  // 处理图片上传
  const handleImageUpload = async (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    if (!file) return;

    // 验证文件类型
    const allowedTypes = ['image/jpeg', 'image/png', 'image/webp', 'image/gif'];
    if (!allowedTypes.includes(file.type)) {
      setError('仅支持 JPG、PNG、WebP、GIF 格式的图片');
      return;
    }

    // 验证文件大小（最大 10MB）
    if (file.size > 10 * 1024 * 1024) {
      setError('图片大小不能超过 10MB');
      return;
    }

    // 显示本地预览
    const previewUrl = URL.createObjectURL(file);
    setActorImagePreview(previewUrl);
    setError(null);

    // 上传图片
    setIsUploading(true);
    try {
      const formData = new FormData();
      formData.append('file', file);

      const response = await fetch('/api/upload-image', {
        method: 'POST',
        body: formData,
      });

      if (!response.ok) {
        const errorData = await response.json();
        throw new Error(errorData.error || '图片上传失败');
      }

      const data = await response.json();
      setActorImageUrl(data.imageUrl);
    } catch (err) {
      setError(err instanceof Error ? err.message : '图片上传失败');
      setActorImagePreview(null);
    } finally {
      setIsUploading(false);
    }
  };

  // 移除已上传的图片
  const handleRemoveImage = () => {
    setActorImageUrl(null);
    if (actorImagePreview) {
      URL.revokeObjectURL(actorImagePreview);
    }
    setActorImagePreview(null);
    if (fileInputRef.current) {
      fileInputRef.current.value = '';
    }
  };

  // 生成视频
  const handleGenerate = async () => {
    if (!script.trim()) {
      setError('请输入视频脚本');
      return;
    }

    setIsGenerating(true);
    setError(null);
    setVideoUrl(null);
    setProgress('正在初始化视频生成...');

    try {
      const response = await fetch('/api/generate-video', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          prompt: script,
          duration,
          resolution,
          ratio,
          imageUrl: actorImageUrl,
        }),
      });

      if (!response.ok) {
        const errorData = await response.json();
        throw new Error(errorData.error || '视频生成失败');
      }

      const data = await response.json();
      setProgress('视频生成完成！');
      setVideoUrl(data.videoUrl);
    } catch (err) {
      setError(err instanceof Error ? err.message : '视频生成失败，请重试');
      setProgress('');
    } finally {
      setIsGenerating(false);
    }
  };

  // 重置所有
  const handleReset = () => {
    setVideoUrl(null);
    setScript('');
    handleRemoveImage();
    setProgress('');
    setError(null);
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-900 via-purple-900 to-slate-900">
      <div className="container mx-auto px-4 py-8">
        {/* 头部 */}
        <div className="text-center mb-8">
          <div className="flex items-center justify-center gap-3 mb-4">
            <Video className="w-10 h-10 text-purple-400" />
            <h1 className="text-4xl font-bold text-white">Seedance 视频生成器</h1>
            <Sparkles className="w-8 h-8 text-yellow-400" />
          </div>
          <p className="text-slate-300 text-lg">上传演员照片，输入视频脚本，AI 将为您生成精彩视频</p>
        </div>

        <div className="grid lg:grid-cols-2 gap-6 max-w-7xl mx-auto">
          {/* 左侧：输入区域 */}
          <Card className="bg-slate-800/50 border-slate-700 backdrop-blur-sm">
            <CardHeader>
              <CardTitle className="text-white flex items-center gap-2">
                <Play className="w-5 h-5 text-purple-400" />
                视频配置
              </CardTitle>
              <CardDescription className="text-slate-400">
                上传演员照片并描述您想要生成的视频内容
              </CardDescription>
            </CardHeader>
            <CardContent className="space-y-6">
              {/* 图片上传区域 */}
              <div className="space-y-2">
                <Label className="text-slate-200 flex items-center gap-2">
                  <User className="w-4 h-4" />
                  演员照片（可选）
                </Label>
                
                {actorImagePreview ? (
                  <div className="relative group">
                    <div className="relative w-full aspect-video rounded-lg overflow-hidden bg-slate-900/50 border border-slate-600">
                      <img
                        src={actorImagePreview}
                        alt="演员照片"
                        className="w-full h-full object-contain"
                      />
                      {isUploading && (
                        <div className="absolute inset-0 bg-black/50 flex items-center justify-center">
                          <Loader2 className="w-8 h-8 animate-spin text-purple-400" />
                        </div>
                      )}
                    </div>
                    <button
                      onClick={handleRemoveImage}
                      className="absolute top-2 right-2 p-1.5 bg-red-600 hover:bg-red-700 rounded-full text-white opacity-0 group-hover:opacity-100 transition-opacity"
                      disabled={isGenerating}
                    >
                      <X className="w-4 h-4" />
                    </button>
                    {actorImageUrl && (
                      <p className="text-xs text-green-400 mt-1 flex items-center gap-1">
                        <span className="w-2 h-2 bg-green-400 rounded-full"></span>
                        图片已上传，将作为视频第一帧
                      </p>
                    )}
                  </div>
                ) : (
                  <div
                    onClick={() => fileInputRef.current?.click()}
                    className="flex flex-col items-center justify-center w-full aspect-video rounded-lg border-2 border-dashed border-slate-600 bg-slate-900/30 hover:bg-slate-900/50 hover:border-purple-500 cursor-pointer transition-all"
                  >
                    <Upload className="w-10 h-10 text-slate-500 mb-3" />
                    <p className="text-slate-400 text-sm">点击上传演员照片</p>
                    <p className="text-slate-500 text-xs mt-1">支持 JPG、PNG、WebP、GIF，最大 10MB</p>
                  </div>
                )}
                
                <input
                  ref={fileInputRef}
                  type="file"
                  accept="image/jpeg,image/png,image/webp,image/gif"
                  onChange={handleImageUpload}
                  className="hidden"
                  disabled={isGenerating || isUploading}
                />
              </div>

              {/* 脚本输入 */}
              <div className="space-y-2">
                <Label htmlFor="script" className="text-slate-200 flex items-center gap-2">
                  <ImageIcon className="w-4 h-4" />
                  视频脚本
                </Label>
                <Textarea
                  id="script"
                  placeholder={actorImageUrl 
                    ? "描述视频中演员的动作和场景，例如：这位演员微笑着走向镜头，身后是美丽的日落..." 
                    : "描述您想要生成的视频内容，例如：一只可爱的橘猫在阳光下打盹，镜头慢慢推进..."}
                  value={script}
                  onChange={(e) => setScript(e.target.value)}
                  className="min-h-[150px] bg-slate-900/50 border-slate-600 text-white placeholder:text-slate-500 focus:border-purple-500 focus:ring-purple-500"
                  disabled={isGenerating}
                />
              </div>

              {/* 参数设置 */}
              <div className="grid grid-cols-2 gap-4">
                {/* 视频时长 */}
                <div className="space-y-2">
                  <Label className="text-slate-200">视频时长: {duration}秒</Label>
                  <Slider
                    value={[duration]}
                    onValueChange={(value) => setDuration(value[0])}
                    min={4}
                    max={12}
                    step={1}
                    className="w-full"
                    disabled={isGenerating}
                  />
                </div>

                {/* 视频分辨率 */}
                <div className="space-y-2">
                  <Label className="text-slate-200">分辨率</Label>
                  <Select
                    value={resolution}
                    onValueChange={(value: '480p' | '720p' | '1080p') => setResolution(value)}
                    disabled={isGenerating}
                  >
                    <SelectTrigger className="bg-slate-900/50 border-slate-600 text-white">
                      <SelectValue placeholder="选择分辨率" />
                    </SelectTrigger>
                    <SelectContent className="bg-slate-800 border-slate-700">
                      <SelectItem value="480p">480p</SelectItem>
                      <SelectItem value="720p">720p</SelectItem>
                      <SelectItem value="1080p">1080p</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
              </div>

              {/* 画幅比例 */}
              <div className="space-y-2">
                <Label className="text-slate-200">画幅比例</Label>
                <Select
                  value={ratio}
                  onValueChange={(value: '16:9' | '9:16' | '1:1') => setRatio(value)}
                  disabled={isGenerating}
                >
                  <SelectTrigger className="bg-slate-900/50 border-slate-600 text-white">
                    <SelectValue placeholder="选择画幅比例" />
                  </SelectTrigger>
                  <SelectContent className="bg-slate-800 border-slate-700">
                    <SelectItem value="16:9">16:9 (横屏)</SelectItem>
                    <SelectItem value="9:16">9:16 (竖屏)</SelectItem>
                    <SelectItem value="1:1">1:1 (方形)</SelectItem>
                  </SelectContent>
                </Select>
              </div>

              {/* 生成按钮 */}
              <Button
                onClick={handleGenerate}
                disabled={isGenerating || !script.trim() || isUploading}
                className="w-full bg-purple-600 hover:bg-purple-700 text-white font-semibold py-6 text-lg transition-all duration-200 disabled:opacity-50"
              >
                {isGenerating ? (
                  <>
                    <Loader2 className="w-5 h-5 mr-2 animate-spin" />
                    生成中...
                  </>
                ) : (
                  <>
                    <Sparkles className="w-5 h-5 mr-2" />
                    生成视频
                  </>
                )}
              </Button>

              {/* 进度提示 */}
              {progress && (
                <div className="text-center text-purple-300 text-sm animate-pulse">
                  {progress}
                </div>
              )}

              {/* 错误提示 */}
              {error && (
                <div className="p-4 bg-red-900/30 border border-red-700 rounded-lg text-red-300 text-sm">
                  {error}
                </div>
              )}
            </CardContent>
          </Card>

          {/* 右侧：视频预览区域 */}
          <Card className="bg-slate-800/50 border-slate-700 backdrop-blur-sm">
            <CardHeader>
              <CardTitle className="text-white flex items-center gap-2">
                <Video className="w-5 h-5 text-purple-400" />
                视频预览
              </CardTitle>
              <CardDescription className="text-slate-400">
                生成的视频将在这里显示
              </CardDescription>
            </CardHeader>
            <CardContent>
              {videoUrl ? (
                <div className="space-y-4">
                  <div className="relative rounded-lg overflow-hidden bg-black">
                    <video
                      src={videoUrl}
                      controls
                      autoPlay
                      className="w-full aspect-video object-contain"
                    />
                  </div>
                  <div className="flex gap-2">
                    <Button
                      asChild
                      className="flex-1 bg-purple-600 hover:bg-purple-700"
                    >
                      <a href={videoUrl} download target="_blank" rel="noopener noreferrer">
                        下载视频
                      </a>
                    </Button>
                    <Button
                      variant="outline"
                      onClick={handleReset}
                      className="flex-1 border-slate-600 text-slate-300 hover:bg-slate-700"
                    >
                      重新生成
                    </Button>
                  </div>
                </div>
              ) : (
                <div className="flex flex-col items-center justify-center h-80 text-slate-500">
                  <Video className="w-16 h-16 mb-4 opacity-30" />
                  <p className="text-center">
                    上传演员照片（可选）并输入脚本<br />
                    点击生成按钮，视频将在这里展示
                  </p>
                </div>
              )}
            </CardContent>
          </Card>
        </div>

        {/* 使用提示 */}
        <div className="mt-8 max-w-4xl mx-auto">
          <Card className="bg-slate-800/30 border-slate-700">
            <CardContent className="py-4">
              <h3 className="text-white font-semibold mb-3">使用提示：</h3>
              <ul className="text-slate-400 text-sm space-y-2">
                <li>• <span className="text-purple-300">上传演员照片</span>：照片将作为视频的第一帧，视频中的人物会基于您的照片生成</li>
                <li>• 详细描述场景、动作、镜头运动等细节，效果更佳</li>
                <li>• 支持生成 4-12 秒的视频，时长越长生成时间越久</li>
                <li>• 如需生成对话或配音，可在脚本中用引号标注对话内容</li>
                <li>• 视频生成需要一定时间，请耐心等待（通常 30-90 秒）</li>
              </ul>
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  );
}
