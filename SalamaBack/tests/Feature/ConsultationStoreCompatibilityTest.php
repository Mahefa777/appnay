<?php

namespace Tests\Feature;

use App\Http\Controllers\Api\ConsultationController;
use App\Models\Consultation;
use App\Services\CareSessionService;
use App\Services\BillableItemService;
use App\Services\InvoiceService;
use App\Services\PaymentService;
use App\Services\FinancialAuditService;
use App\Services\BillingCatalogService;
use App\Services\ConsultationService;
use Illuminate\Auth\GenericUser;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Auth;
use Illuminate\Support\Facades\Schema;
use Tests\TestCase;

class ConsultationStoreCompatibilityTest extends TestCase
{
    use RefreshDatabase;
    protected function setUp(): void
    {
        parent::setUp();

        // Supprimer les tables créées par les migrations (consultations, personnel)
        // car le test en recrée explicitement pour des raisons de compatibilité.
        foreach (['consultations', 'personnel'] as $table) {
            if (Schema::hasTable($table)) {
                Schema::drop($table);
            }
        }
    }

    public function test_store_creates_consultation_without_sql_error_when_date_columns_are_missing(): void
    {
        Schema::create('consultations', function ($table) {
            $table->id();
            $table->unsignedBigInteger('patient_id')->nullable();
            $table->unsignedBigInteger('doctor_id')->nullable();
            $table->unsignedBigInteger('etablissement_id')->nullable();
            $table->unsignedBigInteger('personnel_id')->nullable();
            $table->string('reason')->nullable();
            $table->string('nom')->nullable();
            $table->string('prenom')->nullable();
            $table->integer('age')->nullable();
            $table->string('sexe')->nullable();
            $table->string('adresse')->nullable();
            $table->string('telephone')->nullable();
            $table->timestamps();
        });

        Schema::create('personnel', function ($table) {
            $table->id();
            $table->unsignedBigInteger('etablissement_id')->nullable();
            $table->timestamps();
        });

        $user = new GenericUser([
            'id' => 1,
            'etablissement_id' => 1,
            'name' => 'Test User',
            'email' => 'test@example.com',
        ]);
        Auth::setUser($user);

        $sessionService = app(CareSessionService::class);
        $billableService = app(BillableItemService::class);
        $controller = new ConsultationController($sessionService, $billableService);

        $request = Request::create('/api/consultations', 'POST', [
            'consultation_date' => '2026-07-31',
            'consultation_time' => '09:30',
            'reason' => 'Test de régression',
            'nom' => 'Rakoto',
            'prenom' => 'Jean',
            'age' => 34,
            'sexe' => 'M',
            'telephone' => '0320000000',
            'adresse' => 'Antananarivo',
            'etablissement_id' => 1,
        ]);

        $response = $controller->store($request);

        $this->assertSame(201, $response->getStatusCode());
        $this->assertTrue($response->getData(true)['success']);
        $this->assertSame(1, Consultation::count());
        $this->assertNotNull(Consultation::first()->fresh());
    }
}
