<?php

namespace Tests\Feature;

use App\Models\PetState;
use App\Models\School;
use App\Models\SchoolClass;
use App\Models\Student;
use App\Models\VideoProgress;
use Carbon\Carbon;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Illuminate\Support\Facades\Hash;
use Tests\TestCase;

class VideoTest extends TestCase
{
    use RefreshDatabase;

    private Student $student;

    private PetState $pet;

    protected function setUp(): void
    {
        parent::setUp();

        $school = School::create(['nama' => 'SD Negeri 1 Magelang', 'kode' => 'S1']);
        $class = SchoolClass::create(['school_id' => $school->id, 'nama' => 'Kelas 4A', 'tingkat' => 4]);

        $this->student = Student::create([
            'school_id' => $school->id,
            'class_id' => $class->id,
            'kode' => 'S1-01',
            'pin_hash' => Hash::make('1234'),
            'pet_name' => 'Dento Hero',
        ]);

        $this->pet = PetState::create([
            'student_id' => $this->student->id,
            'kebersihan' => 50,
            'kebahagiaan' => 50,
            'koin' => 0,
            'xp' => 0,
            'level' => 1,
            'last_decay_at' => Carbon::now(),
        ]);
    }

    public function test_videos_index_returns_single_unlocked_educational_video(): void
    {
        $response = $this->actingAs($this->student, 'student')
            ->getJson(route('api.videos.index'));

        $response->assertStatus(200)
            ->assertJsonStructure([
                'videos' => [
                    '*' => [
                        'id',
                        'urutan',
                        'judul',
                        'durasi_detik',
                        'file_exists',
                        'file_url',
                        'poster_url',
                        'unlocked',
                        'is_completed',
                    ],
                ],
            ]);

        $videos = $response->json('videos');
        $this->assertCount(1, $videos);
        $this->assertEquals('video-1', $videos[0]['id']);
        $this->assertTrue($videos[0]['unlocked']);
        $this->assertTrue($videos[0]['file_exists']);
        $this->assertStringEndsWith('/stream/videos/edukasi_gigi.mp4', $videos[0]['file_url']);
    }

    public function test_can_record_video_progress(): void
    {
        $response = $this->actingAs($this->student, 'student')
            ->postJson(route('api.videos.progress', ['id' => 'video-1']), [
                'detik' => 45,
                'sumber' => 'kelas',
            ]);

        $response->assertStatus(200)
            ->assertJson([
                'success' => true,
                'detik_ditonton' => 45,
            ]);

        $this->assertDatabaseHas('video_progress', [
            'student_id' => $this->student->id,
            'video_id' => 'video-1',
            'detik_ditonton' => 45,
            'sumber' => 'kelas',
        ]);
    }

    public function test_complete_requires_90_percent_unless_teacher_assisted(): void
    {
        // Durasi video-1 = 238 detik, 90% = 214 detik.
        // Coba selesaikan saat baru 30 detik
        VideoProgress::create([
            'student_id' => $this->student->id,
            'video_id' => 'video-1',
            'detik_ditonton' => 30,
        ]);

        $failResponse = $this->actingAs($this->student, 'student')
            ->postJson(route('api.videos.complete', ['id' => 'video-1']));

        $failResponse->assertStatus(422);

        // Dengan teacher_assisted = true
        $successResponse = $this->actingAs($this->student, 'student')
            ->postJson(route('api.videos.complete', ['id' => 'video-1']), [
                'teacher_assisted' => true,
            ]);

        $successResponse->assertStatus(200)->assertJson(['completed' => true]);

        $this->assertDatabaseHas('video_progress', [
            'student_id' => $this->student->id,
            'video_id' => 'video-1',
        ]);
    }

    public function test_complete_accepts_atomic_detik_when_reaching_threshold(): void
    {
        $response = $this->actingAs($this->student, 'student')
            ->postJson(route('api.videos.complete', ['id' => 'video-1']), [
                'detik' => 238,
                'sumber' => 'pasca_pretest',
            ]);

        $response->assertStatus(200)->assertJson(['completed' => true]);

        $this->assertDatabaseHas('video_progress', [
            'student_id' => $this->student->id,
            'video_id' => 'video-1',
            'detik_ditonton' => 238,
            'sumber' => 'pasca_pretest',
        ]);
    }

    public function test_video_challenge_awards_rewards_only_once(): void
    {
        VideoProgress::create([
            'student_id' => $this->student->id,
            'video_id' => 'video-1',
            'detik_ditonton' => 238,
            'selesai_at' => Carbon::now(),
        ]);

        // Jawab tantangan: opsi benar = 0 untuk ketiga soal
        $response = $this->actingAs($this->student, 'student')
            ->postJson(route('api.videos.challenge', ['id' => 'video-1']), [
                'answers' => [0, 0, 0],
            ]);

        $response->assertStatus(200)
            ->assertJson([
                'success' => true,
                'skor' => 3,
                'total' => 3,
                'reward_awarded' => true,
                'koin_didapat' => 15,
                'xp_didapat' => 20,
                'kebersihan_tambah' => 5,
                'kebahagiaan_tambah' => 5,
            ]);

        $this->pet->refresh();
        $this->assertEquals(15, $this->pet->koin);
        $this->assertEquals(20, $this->pet->xp);
        $this->assertEquals(55, $this->pet->kebersihan);
        $this->assertEquals(55, $this->pet->kebahagiaan);

        // Percobaan kedua: tidak memberikan koin ganda
        $repeatResponse = $this->actingAs($this->student, 'student')
            ->postJson(route('api.videos.challenge', ['id' => 'video-1']), [
                'answers' => [0, 0, 0],
            ]);

        $repeatResponse->assertStatus(200)
            ->assertJson([
                'reward_awarded' => false,
                'koin_didapat' => 0,
            ]);

        $this->pet->refresh();
        $this->assertEquals(15, $this->pet->koin); // tetap 15
    }

    public function test_video_stream_supports_byte_range_requests(): void
    {
        $response = $this->withHeaders(['Range' => 'bytes=0-1023'])
            ->get(route('videos.stream', ['filename' => 'edukasi_gigi.mp4']));

        $response->assertStatus(206);
        $response->assertHeader('Accept-Ranges', 'bytes');
        $response->assertHeader('Content-Type', 'video/mp4');
    }
}
