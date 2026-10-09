<?php

namespace Tests\Feature;

use App\Http\Controllers\Api\DashboardController;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Illuminate\Support\Facades\Schema;
use Tests\TestCase;

class DashboardStatsCompatibilityTest extends TestCase
{
    use RefreshDatabase;

    protected function setUp(): void
    {
        parent::setUp();

        // Supprimer la table patients si elle a été créée par les migrations
        // car le test en recrée une avec une structure simplifiée.
        if (Schema::hasTable('patients')) {
            Schema::drop('patients');
        }

        Schema::create('patients', function (Blueprint $table) {
            $table->id();
            $table->unsignedBigInteger('etablissement_id')->nullable();
            $table->char('sexe', 1)->nullable();
            $table->timestamps();
        });
    }

    public function test_patient_stats_do_not_require_deleted_at_or_sexe_columns(): void
    {
        $controller = new DashboardController();
        $method = new \ReflectionMethod($controller, 'getPatientStats');
        $method->setAccessible(true);

        $stats = $method->invoke($controller, null);

        $this->assertSame(0, $stats['patients_count']);
        $this->assertSame(0, $stats['patients_hommes']);
        $this->assertSame(0, $stats['patients_femmes']);
        $this->assertSame(0, $stats['patients_today']);
        $this->assertSame(0, $stats['patients_actifs']);
    }
}
